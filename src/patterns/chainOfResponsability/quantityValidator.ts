import { Request, Response } from "express";
import { Validator } from "./validator";

// PASO 3 - Validador de Cantidad
export class QuantityValidator extends Validator {
  validate(req: Request, res: Response): boolean {
    const { quantity } = req.body;
    if (!quantity || typeof quantity !== "number" || quantity <= 0) {
      res.status(400).json({
        error: "Cantidad inválida",
        message: "La cantidad debe ser un número mayor a 0",
      });
      return false;
    }
    return this.next ? this.next.validate(req, res) : true;
  }
}
