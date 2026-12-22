import { GlobalRegistrator } from '@happy-dom/global-registrator';

export const registerDom = (): void => {
  if (!GlobalRegistrator.isRegistered) {
    GlobalRegistrator.register({ url: 'http://localhost/' });
  }
};

registerDom();
