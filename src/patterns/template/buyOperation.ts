import { config } from "../../config/config";
import { Asset, Transaction, User } from "../../models/types";
import { MarketSimulationService } from "../../services/MarketSimulationService";
import { PortfolioService } from "../../services/PortfolioService";
import { storage } from "../../utils/storage";
import { TradingOperation } from "./tradingOperationTemplate";

export class BuyOperation extends TradingOperation {
  constructor(
    private portfolioService: PortfolioService,
    private marketSimulationService: MarketSimulationService
  ) {
    super();
  }

  protected checkSomething(userId: string, asset: Asset, quantity: number) {
    // Nada extra para compra
  }

  // Cálculo de comisiones
  protected calculateFees(grossAmount: number): number {
    const feePercentage = config.tradingFees.buyFeePercentage;
    const calculatedFee = grossAmount * feePercentage;
    return Math.max(calculatedFee, config.tradingFees.minimumFee);
  }

  protected checkFundsOrHoldings(
    user: User,
    asset: Asset,
    quantity: number,
    grossAmount: number,
    fees: number
  ) {
    //Se calcula totalCost aca porque los calculos son distintos
    const totalCost = grossAmount + fees;
    // Verificar fondos suficientes
    if (!user.canAfford(totalCost)) throw new Error("Fondos insuficientes");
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
      "buy",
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
    const totalCost = grossAmount + fees;
    user.deductBalance(totalCost);
  }

  protected updatePortfolio(
    userId: string,
    symbol: string,
    quantity: number,
    executionPrice: number
  ): void {
    const portfolio = storage.getPortfolioByUserId(userId);
    if (!portfolio) return;

    // Agregar las acciones al portafolio
    portfolio.addHolding(symbol, quantity, executionPrice);

    // Recalcular valores actuales
    this.portfolioService.recalculatePortfolioValues(portfolio);

    storage.updatePortfolio(portfolio);
  }

  protected simulateMarketImpact(symbol: string, quantity: number): void {
    // Simular volatilidad del mercado después de la operación
    this.marketSimulationService.simulateMarketImpact(symbol, quantity, "buy");
  }
}
