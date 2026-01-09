declare module 'amfjs' {
  export const AMF3: any;
  export class AMFDecoder {
    constructor(stream: any);
    decode(format: any): any;
  }
  const amfjs: {
    AMF3: any;
    AMFDecoder: typeof AMFDecoder;
  };
  export default amfjs;
}

