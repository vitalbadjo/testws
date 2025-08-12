export class BinaryWriter {
  private _buffer: Buffer;
  private _length: number;

  constructor(size?: number) {
    if (!size || size <= 0) {
      size = Buffer.poolSize / 2;
    }
    this._buffer = Buffer.alloc(size);
    this._length = 0;
  }

  private checkAlloc(size: number): void {
    const needed = this._length + size;
    const chunk = Math.max(Buffer.poolSize / 2, 1024);
    const chunkCount = Math.ceil(needed / chunk);

    if (this._buffer.length >= needed) {
      return;
    }

    const buffer = Buffer.alloc(chunkCount * chunk);
    new Uint8Array(buffer.buffer).set(
      new Uint8Array(
        this._buffer.buffer,
        this._buffer.byteOffset,
        this._length,
      ),
    );
    this._buffer = buffer;
  }

  writeUInt8(value: number): void {
    this.checkAlloc(1);
    this._buffer[this._length++] = value;
  }

  writeInt8(value: number): void {
    this.checkAlloc(1);
    this._buffer[this._length++] = value;
  }

  writeUInt16(value: number): void {
    this.checkAlloc(2);
    this._buffer[this._length++] = value;
    this._buffer[this._length++] = value >> 8;
  }

  writeInt16(value: number): void {
    this.checkAlloc(2);
    this._buffer[this._length++] = value;
    this._buffer[this._length++] = value >> 8;
  }

  writeUInt32(value: number): void {
    this.checkAlloc(4);
    this._buffer[this._length++] = value;
    this._buffer[this._length++] = value >> 8;
    this._buffer[this._length++] = value >> 16;
    this._buffer[this._length++] = value >> 24;
  }

  writeInt32(value: number): void {
    this.checkAlloc(4);
    this._buffer[this._length++] = value;
    this._buffer[this._length++] = value >> 8;
    this._buffer[this._length++] = value >> 16;
    this._buffer[this._length++] = value >> 24;
  }

  writeFloat(value: number): void {
    this.checkAlloc(4);
    this._buffer.writeFloatLE(value, this._length);
    this._length += 4;
  }

  writeDouble(value: number): void {
    this.checkAlloc(8);
    this._buffer.writeDoubleLE(value, this._length);
    this._length += 8;
  }

  writeBytes(data: Buffer | Uint8Array): void {
    const bytes = Buffer.isBuffer(data)
      ? new Uint8Array(data.buffer, data.byteOffset, data.length)
      : data;
    this.checkAlloc(bytes.length);

    new Uint8Array(
      this._buffer.buffer,
      this._buffer.byteOffset,
      this._buffer.length,
    ).set(bytes, this._length);

    this._length += bytes.length;
  }

  writeStringUtf8(value: string): void {
    const length = Buffer.byteLength(value, 'utf8');
    this.checkAlloc(length);
    this._buffer.write(value, this._length, 'utf8');
    this._length += length;
  }

  writeStringUnicode(value: string): void {
    const length = Buffer.byteLength(value, 'ucs2');
    this.checkAlloc(length);
    this._buffer.write(value, this._length, 'ucs2');
    this._length += length;
  }

  writeStringZeroUtf8(value: string): void {
    this.writeStringUtf8(value);
    this.writeUInt8(0);
  }

  writeStringZeroUnicode(value: string): void {
    this.writeStringUnicode(value);
    this.writeUInt16(0);
  }

  getLength(): number {
    return this._length;
  }

  reset(): void {
    this._length = 0;
  }

  toBuffer(): Buffer {
    return Buffer.from(
      new Uint8Array(
        this._buffer.buffer,
        this._buffer.byteOffset,
        this._length,
      ),
    );
  }
}
