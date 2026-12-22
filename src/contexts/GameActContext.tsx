import React, { createContext, useContext } from 'react';

export interface GameActState {
  actTier: 1 | 2 | 3;
  act2Unlocked: boolean;
  act3Unlocked: boolean;
}

const DEFAULT_GAME_ACT_STATE: GameActState = {
  actTier: 1,
  act2Unlocked: false,
  act3Unlocked: false,
};

export const GameActContext = createContext<GameActState>(DEFAULT_GAME_ACT_STATE);

export function useGameAct(): GameActState {
  return useContext(GameActContext);
}
