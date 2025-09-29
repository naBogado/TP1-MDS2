import { Request, Response } from "express";

//PASO 1 - Clase base para las validaciones
export abstract class Validator {
  //Esto apunta al la siguiente validación, armando la cadena
  protected next?: Validator;
  setNext(next: Validator): Validator {
    this.next = next;
    return next;
  }

  //Validacion en sí
  abstract validate(req: Request, res: Response): boolean;
}
