import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/apiResponse';
import { countryService } from './country.service';

export class CountryController {
  listCountries = asyncHandler(async (_req: Request, res: Response) => {
    const countries = await countryService.listCountries();
    return sendResponse(res, 200, 'Countries fetched successfully', countries);
  });

  getCountryById = asyncHandler(async (req: Request, res: Response) => {
    const country = await countryService.getCountryById(req.params.id as string);
    return sendResponse(res, 200, 'Country details fetched successfully', country);
  });

  createCountry = asyncHandler(async (req: Request, res: Response) => {
    const country = await countryService.createCountry(req.user!.id, req.body);
    return sendResponse(res, 201, 'Country created successfully', country);
  });

  updateCountry = asyncHandler(async (req: Request, res: Response) => {
    const country = await countryService.updateCountry(
      req.user!.id,
      req.params.id as string,
      req.body
    );
    return sendResponse(res, 200, 'Country updated successfully', country);
  });

  deleteCountry = asyncHandler(async (req: Request, res: Response) => {
    await countryService.deleteCountry(req.user!.id, req.params.id as string);
    return sendResponse(res, 200, 'Country deleted successfully');
  });
}

export const countryController = new CountryController();
