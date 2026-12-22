import type {
  DynamicModule,
  OnModuleDestroy,
  OnModuleInit,
  Provider,
} from '@nestjs/common';
import { Inject, Module } from '@nestjs/common';

import { PROFANITY_ENGINE, PROFANITY_OPTIONS } from './constants/index.js';
import type {
  ProfanityEngine,
  ProfanityModuleAsyncOptions,
  ProfanityModuleOptions,
} from './models/index.js';
import { ProfanityService } from './profanity.service.js';
import {
  createEngine,
  resetCurrentCheck,
  setCurrentCheck,
} from './services/engine/index.js';

const createModule = (
  optionsProvider: Provider,
  imports: DynamicModule['imports'] = [],
): DynamicModule => ({
  module: ProfanityModule,
  global: true,
  imports,
  providers: [
    optionsProvider,
    {
      provide: PROFANITY_ENGINE,
      inject: [PROFANITY_OPTIONS],
      useFactory: createEngine,
    },
    ProfanityService,
  ],
  exports: [ProfanityService],
});

@Module({})
export class ProfanityModule implements OnModuleInit, OnModuleDestroy {
  constructor(
    @Inject(PROFANITY_ENGINE) private readonly engine: ProfanityEngine,
  ) {}

  static forRoot(options: ProfanityModuleOptions = {}): DynamicModule {
    return createModule({ provide: PROFANITY_OPTIONS, useValue: options });
  }

  static forRootAsync<Deps extends unknown[]>({
    imports,
    inject = [],
    useFactory,
  }: ProfanityModuleAsyncOptions<Deps>): DynamicModule {
    return createModule(
      { provide: PROFANITY_OPTIONS, inject, useFactory },
      imports,
    );
  }

  onModuleInit(): void {
    setCurrentCheck(this.engine.check);
  }

  onModuleDestroy(): void {
    resetCurrentCheck(this.engine.check);
  }
}
