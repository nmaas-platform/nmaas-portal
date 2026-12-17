import { BundleBasic } from './bundle-basic';

describe('BundleBasic', () => {

  it('should create an instance', () => {

    expect(new BundleBasic('name','codename',[],[])).toBeTruthy();
  });
});
