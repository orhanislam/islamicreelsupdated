declare module "mp3-duration" {
  function mp3Duration(
    bufferOrPath: Buffer | string,
    callback?: (err: Error | null, duration: number) => void
  ): Promise<number>;
  export = mp3Duration;
}

declare module "fluent-ffmpeg" {
  const ffmpeg: any;
  export = ffmpeg;
}

declare module "flubber" {
  export function interpolate(
    fromShape: string | Array<[number, number]>,
    toShape: string | Array<[number, number]>,
    options?: { maxSegmentLength?: number; single?: boolean; string?: boolean }
  ): (t: number) => string;
}
