import { Request, Response } from "express";
import { Validator } from "./validator";
import { storage } from "../../utils/storage";

// PASO 4 - Validador de Existencia de Asset
export class AssetExistsValidator extends Validator {
  validate(req: Request, res: Response): boolean {
    const { symbol } = req.body;
    // Verificar que el activo existe
    const asset = storage.getAssetBySymbol(symbol.toUpperCase());
    if (!asset) {
      res.status(404).json({
        error: "Activo no encontrado",
        message: `El activo ${symbol} no existe`,
      });
      return false;
    }
    return this.next ? this.next.validate(req, res) : true;
  }
}
