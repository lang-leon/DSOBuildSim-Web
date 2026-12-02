import { Injectable } from '@angular/core';
import { GameDataDTO } from '../models/gamedataDTOs/GameDataDTO';
import { loadData } from '../utils/loading-utils';

@Injectable({
  providedIn: 'root',
})
export class GameDataService {
  readonly gameData: GameDataDTO = loadData();
}