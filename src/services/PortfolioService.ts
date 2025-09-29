import { Portfolio } from "../models/types";
import { storage } from "../utils/storage";

//Clase para gestionar Portfolios.
export class PortfolioService {
  //Singleton
  static instance: PortfolioService;

  //Constructor privado que solo puede ser accedido dentro de esta clase.
  private constructor() {}

  //Metodo que retorna la unica instancia
  public static getInstance() {
    if (!PortfolioService.instance) {
      PortfolioService.instance = new PortfolioService();
    }
    return PortfolioService.instance;
  }

  // Actualizar portafolio después de compra
  public updatePortfolioAfterBuy(
    userId: string,
    symbol: string,
    quantity: number,
    price: number
  ): void {
    const portfolio = storage.getPortfolioByUserId(userId);
    if (!portfolio) return;

    // Agregar las acciones al portafolio
    portfolio.addHolding(symbol, quantity, price);

    // Recalcular valores actuales
    this.recalculatePortfolioValues(portfolio);

    storage.updatePortfolio(portfolio);
  }

  // Actualizar portafolio después de venta
  public updatePortfolioAfterSell(
    userId: string,
    symbol: string,
    quantity: number,
    price: number
  ): void {
    const portfolio = storage.getPortfolioByUserId(userId);
    if (!portfolio) return;

    // Remover las acciones del portafolio
    portfolio.removeHolding(symbol, quantity);

    // Recalcular valores actuales
    this.recalculatePortfolioValues(portfolio);

    storage.updatePortfolio(portfolio);
  }

  // Recalcular valores del portafolio
  public recalculatePortfolioValues(portfolio: Portfolio): void {
    // Actualizar el valor actual de cada holding
    portfolio.holdings.forEach((holding) => {
      const asset = storage.getAssetBySymbol(holding.symbol);
      if (asset) {
        holding.updateCurrentValue(asset.currentPrice);
      }
    });

    // Calcular totales del portafolio
    portfolio.calculateTotals();
  }
}
