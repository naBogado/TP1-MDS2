// Servicios de trading
import {
  Transaction,
  Order,
  Asset,
  User,
  Portfolio,
  PortfolioHolding,
} from "../models/types";
import { storage } from "../utils/storage";
import { config } from "../config/config";
import { PortfolioService } from "./PortfolioService";
import { MarketSimulationService } from "./MarketSimulationService";
import { BuyOperation } from "../patterns/template/buyOperation";
import { SellOperation } from "../patterns/template/sellOperation";
import { TradingOperation } from "../patterns/template/tradingOperationTemplate";

//Modifique TradingService para que solo haga la funcion de Trading
//  Las funciones de Gestion del Portfolio y la Simulacion de Impacto del Mercado estan separadas
export class TradingService {
  //Singleton
  static instance: TradingService;

  //Ahora TradingService recibe una instancia de PortfolioService y de MarketSimulationService
  private portfolioService: PortfolioService;
  private marketSimulationService: MarketSimulationService;
  //Constructor privado que solo puede ser accedido dentro de esta clase.
  private constructor(
    portfolioService: PortfolioService,
    marketSimulationService: MarketSimulationService
  ) {
    this.portfolioService = portfolioService;
    this.marketSimulationService = marketSimulationService;
  }

  //Metodo que retorna la unica instancia
  public static getInstance() {
    if (!TradingService.instance) {
      TradingService.instance = new TradingService(
        PortfolioService.getInstance(),
        MarketSimulationService.getInstance()
      );
    }
    return TradingService.instance;
  }

  //**FACTORY METHOD */
  private createTradingOperation(type: "buy" | "sell"): TradingOperation {
    switch (type) {
      case "buy":
        return new BuyOperation(
          this.portfolioService,
          this.marketSimulationService
        );
      case "sell":
        return new SellOperation(
          this.portfolioService,
          this.marketSimulationService
        );
      default:
        throw new Error(`Tipo de operación desconocido: ${type}`);
    }
  }

  // Ejecutar orden de compra al precio de mercado
  async executeBuyOrder(userId: string, symbol: string, quantity: number) {
    //Esto viene de Factory Method
    const operation = this.createTradingOperation("buy");
    const transactionIdExt = this.generateTransactionId();
    return operation.operationProcess(
      userId,
      symbol,
      quantity,
      transactionIdExt
    );
  }

  // Ejecutar orden de venta al precio de mercado
  async executeSellOrder(userId: string, symbol: string, quantity: number) {
    //Esto viene de Factory Method
    const operation = this.createTradingOperation("sell");
    const transactionIdExt = this.generateTransactionId();
    return operation.operationProcess(
      userId,
      symbol,
      quantity,
      transactionIdExt
    );
  }

  // Generar ID único para transacciones
  private generateTransactionId(): string {
    return "txn_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
  }

  // Obtener historial de transacciones
  getTransactionHistory(userId: string): Transaction[] {
    return storage.getTransactionsByUserId(userId);
  }
}
