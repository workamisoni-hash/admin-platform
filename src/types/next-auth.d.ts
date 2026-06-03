import "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    role: string;
    tenantId: string | null;
    permissions: Record<string, string[]>;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string | null;
      role: string;
      tenantId: string | null;
      permissions: Record<string, string[]>;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    tenantId: string | null;
    permissions: Record<string, string[]>;
  }
}
