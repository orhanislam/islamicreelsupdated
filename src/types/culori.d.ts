declare module "culori" {
  export interface RgbColor {
    mode: "rgb";
    r: number;
    g: number;
    b: number;
    alpha?: number;
  }
  export interface OklchColor {
    mode: "oklch";
    l: number;
    c: number;
    h?: number;
    alpha?: number;
  }
  export type ColorInput = string | RgbColor | OklchColor | Record<string, any>;

  export function parse(color: string): Record<string, any> | undefined;
  export function oklch(color: ColorInput): OklchColor | undefined;
  export function rgb(color: ColorInput): RgbColor | undefined;
  export function formatHex(color: ColorInput): string;
  export function formatRgb(color: ColorInput): string;
  export function interpolate(
    colors: ColorInput[],
    mode?: string,
  ): (t: number) => Record<string, any>;
}
