import { Request, Response } from "express";
import { Validator } from "./validator";

// PASO 2 - Validador de simbolo
export class SymbolValidator extends Validator {
  validate(req: Request, res: Response): boolean {
    const { symbol } = req.body;
    // Validaciones adicionales específicas de compra
    if (!symbol || typeof symbol !== "string") {
      res.status(400).json({
        error: "Símbolo requerido",
        message: "El símbolo del activo es requerido",
      });
      //Esto devuelve false si la validación falla para cortar la cadena de validaciones
      //Pero aun así envía la response
      return false;
    }
    //Evalúa si hay siguiente (puede ser el final de la cadena)
    //  Si hay siguiente, llama a su metodo validate
    return this.next ? this.next.validate(req, res) : true;
  }
}
