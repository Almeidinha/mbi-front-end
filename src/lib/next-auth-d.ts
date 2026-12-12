import { DefaultSession } from "next-auth";

// Augment next-auth's built-in types instead of shadowing them, so
// `session.user` keeps its standard shape (name, email, image) plus our extras.
declare module "next-auth" {
  interface Session extends DefaultSession {
    authToken: string;
    error?: string;
  }

  interface User {
    authToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    authToken?: string;
  }
}
