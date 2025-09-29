import { Request, Response } from "express";
import { storage } from "../utils/storage";
import { TradingService } from "../services/TradingService";
import { SymbolValidator } from "../patterns/chainOfResponsability/symbolValidator";
import { QuantityValidator } from "../patterns/chainOfResponsability/quantityValidator";
import { AssetExistsValidator } from "../patterns/chainOfResponsability/assetExistsValidator";

const tradingService = TradingService.getInstance();

//chain of responsability para validaciones
// Controlador de trading - Métodos largos con múltiples responsabilidades
export class TradingController {
  static async buyAsset(req: Request, res: Response) {
    try {
      const user = req.user;
      const { symbol, quantity } = req.body;

      // PASO 1 - Validar Request
      // Validaciones adicionales específicas de compra
      const symbolValidator = new SymbolValidator();

      // PASO 2 - Validar Cantidad Request
      const quantityValidator = new QuantityValidator();

      // PASO 3 - Verificacion Asset Request
      // Verificar que el activo existe
      const assetExistsValidator = new AssetExistsValidator();

      // PASO 4 - Armar la cadena
      symbolValidator.setNext(quantityValidator).setNext(assetExistsValidator);
      //Si alguna de las validaciones falla, corta la ejecución de la función
      if (!symbolValidator.validate(req, res)) return;

      // PASO 5 - Ejecucion
      // Ejecutar orden de compra
      const transaction = await tradingService.executeBuyOrder(
        user.id,
        symbol.toUpperCase(),
        quantity
      );

      // PASO 6 - Actualizar Response
      res.status(201).json({
        message: "Orden de compra ejecutada exitosamente",
        transaction: {
          id: transaction.id,
          type: transaction.type,
          symbol: transaction.symbol,
          quantity: transaction.quantity,
          price: transaction.price,
          fees: transaction.fees,
          timestamp: transaction.timestamp,
          status: transaction.status,
        },
      });
    } catch (error) {
      res.status(400).json({
        error: "Error en orden de compra",
        message: error instanceof Error ? error.message : "Error desconocido",
      });
    }
  }

  static async sellAsset(req: Request, res: Response) {
    try {
      const user = req.user;
      const { symbol, quantity } = req.body;

      // Validaciones similares a buyAsset (código duplicado)
      // PASO 1 - Validar Request
      // Validaciones adicionales específicas de compra
      const symbolValidator = new SymbolValidator();

      // PASO 2 - Validar Cantidad Request
      const quantityValidator = new QuantityValidator();

      // PASO 3 - Verificacion Asset Request
      // Verificar que el activo existe
      const assetExistsValidator = new AssetExistsValidator();

      // PASO 4 - Armar la cadena
      symbolValidator.setNext(quantityValidator).setNext(assetExistsValidator);
      //Si alguna de las validaciones falla, corta la ejecución de la función
      if (!symbolValidator.validate(req, res)) return;

      // Ejecutar orden de venta
      const transaction = await tradingService.executeSellOrder(
        user.id,
        symbol.toUpperCase(),
        quantity
      );

      res.status(201).json({
        message: "Orden de venta ejecutada exitosamente",
        transaction: {
          id: transaction.id,
          type: transaction.type,
          symbol: transaction.symbol,
          quantity: transaction.quantity,
          price: transaction.price,
          fees: transaction.fees,
          timestamp: transaction.timestamp,
          status: transaction.status,
        },
      });
    } catch (error) {
      res.status(400).json({
        error: "Error en orden de venta",
        message: error instanceof Error ? error.message : "Error desconocido",
      });
    }
  }

  static async getTransactionHistory(req: Request, res: Response) {
    try {
      const user = req.user;
      const transactions = tradingService.getTransactionHistory(user.id);

      res.json({
        transactions: transactions.map((transaction) => ({
          id: transaction.id,
          type: transaction.type,
          symbol: transaction.symbol,
          quantity: transaction.quantity,
          price: transaction.price,
          fees: transaction.fees,
          timestamp: transaction.timestamp,
          status: transaction.status,
        })),
      });
    } catch (error) {
      res.status(500).json({
        error: "Error al obtener historial",
        message: error instanceof Error ? error.message : "Error desconocido",
      });
    }
  }
}
