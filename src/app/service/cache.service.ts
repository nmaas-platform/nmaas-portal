
export class CacheService<ID, OBJECT> {

  private readonly cache: Map<ID, OBJECT> = new Map<ID, OBJECT>();

  public getData(id: ID): OBJECT {
    return this.cache.get(id);  
  }
  
  public setData(id: ID, obj: OBJECT): void {
    this.cache.set(id, obj);
  }
  
  public hasData(id: ID): boolean {
    return this.cache.has(id);
  }
  
  public clear(): void {
    this.cache.clear();
  }
}
