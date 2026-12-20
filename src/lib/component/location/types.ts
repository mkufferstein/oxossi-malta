export interface LocationMapped {
  [key: string]: LocationRawData
}

export interface LocationRawData {
  id: string;
  data: {
    name?: { iv: { [key: string] : string } };
  };
}