import { Hono } from "hono";
import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

const PROTO_PATH = "./service-a.proto";
const packageDef = protoLoader.loadSync(PROTO_PATH, {});
const grpcObject = grpc.loadPackageDefinition(packageDef);
const servicesPackage = grpcObject.services;

// --- gRPC Client to ServiceA ---
const client = new servicesPackage.ServiceA(
  "localhost:50051",
  grpc.credentials.createInsecure()
);

// --- Hono HTTP Server ---
const app = new Hono();

app.get("/greet/:name", async (c) => {
  const name = c.req.param("name");

  return new Promise((resolve) => {
    client.Greet({ name }, (err, response) => {
      if (err) {
        resolve(c.text(`gRPC Error: ${err.message}`, 500));
      } else {
        resolve(c.text(response.message));
      }
    });
  });
});

export default {
  fetch: app.fetch,
  port: 3002,
};
