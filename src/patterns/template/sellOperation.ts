import { config } from "../../config/config";
import { Asset, Transaction, User } from "../../models/types";
import { MarketSimulationService } from "../../services/MarketSimulationService";
import { PortfolioService } from "../../services/PortfolioService";
import { storage } from "../../utils/storage";
import { TradingOperation } from "./tradingOperationTemplate";

export class SellOperation extends TradingOperation {
  constructor(
    private portfolioService: PortfolioService,
    private marketSimulationService: MarketSimulationService
  ) {
    super();
  }

  protected checkSomething(userId: string, asset: Asset, quantity: number) {
    // Verificar si existe el portfolio del usuario
    const portfolio = storage.getPortfolioByUserId(userId);
    if (!portfolio) {
      throw new Error("Portafolio no encontrado");
    }

    const holding = portfolio.holdings.find((h) => h.symbol === asset.symbol);
    if (!holding || holding.quantity < quantity) {
      throw new Error("No tienes suficientes activos para vender");
    }
  }

  // Cálculo de comisiones
  protected calculateFees(grossAmount: number): number {
    const feePercentage = config.tradingFees.sellFeePercentage;
    const calculatedFee = grossAmount * feePercentage;
    return Math.max(calculatedFee, config.tradingFees.minimumFee);
  }

  protected checkFundsOrHoldings(
    user: string,
    asset: Asset,
    quantity: number,
    grossAmount: number,
    fees: number
  ) {
    // Los holdings ya se verifican en checkSomething()
  }

  protected createTransaction(
    transactionId: string,
    userId: string,
    symbol: string,
    quantity: number,
    executionPrice: number,
    fees: number
  ): Transaction {
    return new Transaction(
      transactionId,
      userId,
      "sell",
      symbol,
      quantity,
      executionPrice,
      fees
    );
  }

  protected updateUserBalance(
    user: User,
    grossAmount: number,
    fees: number,
    executionPrice: number,
    quantity: number
  ) {
    const netAmount = grossAmount - fees;
    user.addBalance(netAmount);
  }

  protected updatePortfolio(
    userId: string,
    symbol: string,
    quantity: number,
    executionPrice: number
  ): void {
    const portfolio = storage.getPortfolioByUserId(userId);
    if (!portfolio) return;

    // Remover las acciones del portafolio
    portfolio.removeHolding(symbol, quantity);

    // Recalcular valores actuales
    this.portfolioService.recalculatePortfolioValues(portfolio);

    storage.updatePortfolio(portfolio);
  }

  protected simulateMarketImpact(symbol: string, quantity: number): void {
    // Simular volatilidad del mercado después de la operación
    this.marketSimulationService.simulateMarketImpact(symbol, quantity, "sell");
  }
}
