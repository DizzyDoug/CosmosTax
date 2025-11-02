import { promises as fs } from "fs";
import { Message } from "./mintscan/types/basic-tx";
import { Msg } from "./mintscan/types/basic-legacy-tx";

export async function writeExampleMessageType(data: any, type: string) {
  const filePath = process.cwd() + `/message_types/${type.replace(/\//g, ".")}.json`
  console.log(`Writing to ${filePath}`)
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (err: any) { console.error(err.message)}
  
}

