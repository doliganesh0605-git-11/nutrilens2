import type { Request, Response } from 'express'
import { lookupBarcode } from '../services/openFoodFacts'

export class BarcodeController {
  lookup = async (req: Request, res: Response): Promise<void> => {
    const code = String(req.params.code)
    const product = await lookupBarcode(code)
    res.json({
      success: true,
      data: product
    })
  }
}
