// The whole backend: one table, one function with its own https address.
import { defineBackend } from '@aws-amplify/backend'
import { Duration, RemovalPolicy, Stack } from 'aws-cdk-lib'
import { AttributeType, Table } from 'aws-cdk-lib/aws-dynamodb'
import { Function, FunctionUrlAuthType, HttpMethod } from 'aws-cdk-lib/aws-lambda'
import { api } from './functions/api/resource'

const backend = defineBackend({ api })
const fn = backend.api.resources.lambda as Function

// 5 + 5 units stays inside DynamoDB's always-free 25, and caps what abuse could ever cost.
const users = new Table(Stack.of(fn), 'Users', {
  partitionKey: { name: 'u', type: AttributeType.STRING },
  readCapacity: 5,
  writeCapacity: 5,
  removalPolicy: RemovalPolicy.RETAIN, // deleting the app must not delete people's history
})
users.grantReadWriteData(fn)
fn.addEnvironment('TABLE', users.tableName)

const url = fn.addFunctionUrl({
  authType: FunctionUrlAuthType.NONE, // no login service: the handler checks each user's secret key
  cors: { allowedOrigins: ['*'], allowedMethods: [HttpMethod.POST], allowedHeaders: ['content-type'], maxAge: Duration.days(1) },
})

backend.addOutput({ custom: { apiUrl: url.url } })
