class Writer {
  private tmpBuf: DataView;
  private readonly b: number[] = [];
  private readonly e: boolean = false;

  constructor(littleEndian: boolean) {
    this.tmpBuf = new DataView(new ArrayBuffer(8));
    this.e = littleEndian;
    this.b = [];
  }

  public setUint8(a: number): void {
    if (a >= 0 && a < 256) this.b.push(a);
  }

  public setInt8(a: number): void {
    if (a >= -128 && a < 128) this.b.push(a);
  }

  public setUint16(a: number): void {
    this.tmpBuf.setUint16(0, a, this.e);
    this.move(2);
  }

  public setInt16(a: number): void {
    this.tmpBuf.setInt16(0, a, this.e);
    this.move(2);
  }

  public setUint32(a: number): void {
    this.tmpBuf.setUint32(0, a, this.e);
    this.move(4);
  }

  public setInt32(a: number): void {
    this.tmpBuf.setInt32(0, a, this.e);
    this.move(4);
  }

  public setFloat32(a: number): void {
    this.tmpBuf.setFloat32(0, a, this.e);
    this.move(4);
  }

  public setFloat64(a: number): void {
    this.tmpBuf.setFloat64(0, a, this.e);
    this.move(8);
  }

  public setStringUTF8(s: string): void {
    const encoder = new TextEncoder();
    const encodedStr = encoder.encode(s);

    encodedStr.forEach((byte) => this.b.push(byte));
    this.b.push(0);
  }

  public pushToB(...values: number[]): void {
    this.b.push(...values);
  }

  public build(): Uint8Array {
    return new Uint8Array(this.b);
  }

  private move(b: number): void {
    for (let i = 0; i < b; i++) this.b.push(this.tmpBuf.getUint8(i));
  }
}

export default Writer;
