import { Transaction } from "../../models/types";
import { storage } from "../../utils/storage";

export abstract class TradingOperation {
  async operationProcess(
    userId: string,
    symbol: string,
    quantity: number,
    transactionIdExt: string
  ): Promise<Transaction> {
    const user = this.getUser(userId);
    const asset = this.getAsset(symbol);
    // El precio de ejecución es siempre el precio actual de mercado
    const executionPrice = asset.currentPrice;

    this.checkSomething(userId, asset, quantity);

    //Para calcular el costo o beneficio:
    const grossAmount = quantity * executionPrice;
    const fees = this.calculateFees(grossAmount); //Funcion que ya existía y recibía 2 parametros, tengo que cambiarla para poder hacerla abstracta y poder aplicar el patron

    // Verificar fondos o holdings suficientes
    this.checkFundsOrHoldings(user, asset, quantity, grossAmount, fees);

    // Crear transacción
    const transactionId = transactionIdExt;
    const transaction = this.createTransaction(
      transactionId,
      userId,
      symbol,
      quantity,
      executionPrice,
      fees
    );

    // Completar la transacción
    transaction.complete();

    // Actualizar balance del usuario
    this.updateUserBalance(user, grossAmount, fees, executionPrice, quantity);
    storage.updateUser(user);

    // Actualizar portafolio
    this.updatePortfolio(userId, symbol, quantity, executionPrice);

    // Guardar transacción
    storage.addTransaction(transaction);

    // Simular volatilidad del mercado después de la operación
    this.simulateMarketImpact(symbol, quantity);

    return transaction;
  }

  // Pasos comunes en ambas operaciones.
  protected getUser(userId: string) {
    // Obtener usuario
    const user = storage.getUserById(userId);
    if (!user) {
      throw new Error("Usuario no encontrado");
    }
    return user;
  }

  protected getAsset(symbol: string) {
    // Obtener activo
    const asset = storage.getAssetBySymbol(symbol);
    if (!asset) {
      throw new Error("Activo no encontrado");
    }
    return asset;
  }

  //Metodos abstractos que varían segun la operación
  protected abstract checkSomething(
    userId: string,
    asset: any,
    quantity: number
  ): void;
  protected abstract calculateFees(grossAmount: number): number;
  protected abstract checkFundsOrHoldings(
    user: any,
    asset: any,
    quantity: number,
    grossAmount: number,
    fees: number
  ): void;
  protected abstract createTransaction(
    transactionId: string,
    userId: string,
    symbol: string,
    quantity: number,
    executionPrice: number,
    fees: number
  ): Transaction;
  protected abstract updateUserBalance(
    user: any,
    grossAmount: number,
    fees: number,
    executionPrice: number,
    quantity: number
  ): void;
  protected abstract updatePortfolio(
    userId: string,
    symbol: string,
    quantity: number,
    executionPrice: number
  ): void;
  protected abstract simulateMarketImpact(
    symbol: string,
    quantity: number
  ): void;
}
