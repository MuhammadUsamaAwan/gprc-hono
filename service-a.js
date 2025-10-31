import { Hono } from "hono";
import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

const PROTO_PATH = "./service-a.proto";
const packageDef = protoLoader.loadSync(PROTO_PATH, {});
const grpcObject = grpc.loadPackageDefinition(packageDef);
const servicesPackage = grpcObject.services;

// --- gRPC Implementation ---
function greet(call, callback) {
  const name = call.request.name;
  callback(null, { message: `Hello from ServiceA, ${name}!` });
}

const grpcServer = new grpc.Server();
grpcServer.addService(servicesPackage.ServiceA.service, { Greet: greet });
grpcServer.bindAsync(
  "0.0.0.0:50051",
  grpc.ServerCredentials.createInsecure(),
  () => {
    console.log("ServiceA gRPC running at 0.0.0.0:50051");
  }
);

// --- Hono HTTP Server ---
const app = new Hono();

app.get("/greet/:name", (c) => {
  const name = c.req.param("name");
  return c.text(`Hello from ServiceA HTTP, ${name}!`);
});

export default {
  fetch: app.fetch,
  port: 3001,
};
