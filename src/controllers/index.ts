// Controladores - Lógica de presentación con múltiples responsabilidades
import { Request, Response } from "express";
import { TradingService } from "../services/TradingService";
import { MarketAnalysisService } from "../services/MarketAnalysisService";
import { MarketSimulationService } from "../services/MarketSimulationService";
import { storage } from "../utils/storage";
import { PortfolioService } from "../services/PortfolioService";

// Instancias de servicios - Candidato para Dependency Injection
const portfolioService = PortfolioService.getInstance();
const analysisService = MarketAnalysisService.getInstance();

// Controlador de análisis
export class AnalysisController {
  static async getRiskAnalysis(req: Request, res: Response) {
    try {
      const user = req.user;
      const riskAnalysis = analysisService.analyzePortfolioRisk(user.id);

      res.json({ riskAnalysis });
    } catch (error) {
      res.status(500).json({
        error: "Error en análisis de riesgo",
        message: error instanceof Error ? error.message : "Error desconocido",
      });
    }
  }

  static async getRecommendations(req: Request, res: Response) {
    try {
      const user = req.user;
      const recommendations = analysisService.generateInvestmentRecommendations(
        user.id
      );

      res.json({ recommendations });
    } catch (error) {
      res.status(500).json({
        error: "Error al generar recomendaciones",
        message: error instanceof Error ? error.message : "Error desconocido",
      });
    }
  }
}
