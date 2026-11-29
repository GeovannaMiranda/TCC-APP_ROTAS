import type { Request, Response } from 'express';
import { requireUserId } from '../../shared/http/authenticate';
import type { UserService } from './UserService';
import { updateProfileSchema } from './user.schemas';

export class UserController {
  constructor(private readonly service: UserService) {}

  me = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.service.getProfile(requireUserId(req)));
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const input = updateProfileSchema.parse(req.body);
    res.json(await this.service.updateProfile(requireUserId(req), input));
  };
}
