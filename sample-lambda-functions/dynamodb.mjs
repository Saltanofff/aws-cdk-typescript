import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
} from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});

//The DocumentClient is a helper that automatically converts DynamoDB’s weird JSON format into normal JS objects
const dynamo = DynamoDBDocumentClient.from(client);

// this env will be created by lambda object in CDK, when it sets env variables for itself  
const tableName = process.env.TODO_DB_TABLE_NAME;

//event contains request info (like HTTP method, body, path params)
//context: metadata about the Lambda invocation (function name, timeout, request ID, CloudWatch log group,
//An async function always returns a Promise — even if you don’t explicitly return one. 
//By writing async, you’re telling Node.js: “This handler will return a Promise, so AWS Lambda knows when the function is done.”
export const handler = async (event, context) => { 
    //=> { ... }  async function handler(event, context) { ... }, async (event, context) => { ... } - the arrow function style is just shorter 
  let body;
  let statusCode = 200;
  const headers = {
    "Content-Type": "application/json",
  };

  try {
    switch (event.httpMethod) {     
      case "GET":
        body = await dynamo.send(
          new ScanCommand({ TableName: tableName })
        );
        console.log(body);
        body = body.Items;
        break;
      case "DELETE":
        let id = event.pathParameters.id;;
        break;
      case "PUT":
        let requestJSON = JSON.parse(event.body);
        await dynamo.send(
          new PutCommand({
            TableName: tableName,
            Item: {
              id: requestJSON.id,
              title: requestJSON.title, 
              desc: requestJSON.desc,
            },
          })
        );
        body = `Put item ${requestJSON.id}`;
        break;
      default:
        throw new Error(`Unsupported route: "${event.httpMethod}"`);
    }
  } catch (err) {
    statusCode = 400;
    body = err.message;
  } finally {
    body = JSON.stringify(body);
  }

  return {
    statusCode,
    body,
    headers,
  };
};