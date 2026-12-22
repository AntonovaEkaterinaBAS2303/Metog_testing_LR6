import { APIRequestContext } from '@playwright/test';

export const BASE_URL = 'https://testing.mtuci.tech';
export const API_URL = `${BASE_URL}/api/v1`;

export const USER = {
  fullName: process.env.STUDENT_NAME ?? '',
  group: process.env.STUDENT_GROUP ?? '',
};

export const WORKSPACE_ID = process.env.WORKSPACE_ID ?? 'ВСТАВЬТЕ_СЮДА_workspace_id';

export async function apiLogin(ctx: APIRequestContext): Promise<string> {
  const res = await ctx.post(`${API_URL}/auth/login`, {
    data: {
      workspace_id: WORKSPACE_ID,
      username: USER.fullName,
      group: USER.group,
    },
  });
  if (!res.ok()) {
    throw new Error(`login failed: ${res.status()} ${await res.text()}`);
  }
  const body = await res.json();
  const token = body.access_token ?? body.token;
  if (!token) {
    throw new Error(`access_token not found in login response: ${JSON.stringify(body)}`);
  }
  return token;
}

export async function apiReset(ctx: APIRequestContext, token: string): Promise<void> {
  const res = await ctx.post(`${API_URL}/workspace/reset`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { confirm: true },
  });
  if (!res.ok() && res.status() !== 204) {
    throw new Error(`reset failed: ${res.status()} ${await res.text()}`);
  }
}

export async function apiGetCart(ctx: APIRequestContext, token: string) {
  const res = await ctx.get(`${API_URL}/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok()) throw new Error(`get cart failed: ${res.status()}`);
  return res.json();
}

export async function apiAddItem(
  ctx: APIRequestContext,
  token: string,
  productId: string,
  quantity: number,
) {
  const res = await ctx.post(`${API_URL}/cart/items`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { product_id: productId, quantity },
  });
  if (!res.ok()) {
    throw new Error(`add item failed: ${res.status()} ${await res.text()}`);
  }
  return res.json();
}

export async function apiSetQuantity(
  ctx: APIRequestContext,
  token: string,
  productId: string,
  quantity: number,
) {
  const res = await ctx.patch(`${API_URL}/cart/items/${productId}`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { quantity },
  });
  if (!res.ok()) {
    throw new Error(`set quantity failed: ${res.status()} ${await res.text()}`);
  }
  return res.json();
}

export async function apiRemoveItem(
  ctx: APIRequestContext,
  token: string,
  productId: string,
) {
  const res = await ctx.delete(`${API_URL}/cart/items/${productId}`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { product_id: productId },
  });
  if (!res.ok() && res.status() !== 204) {
    throw new Error(`remove item failed: ${res.status()} ${await res.text()}`);
  }
}

export async function apiGetProducts(ctx: APIRequestContext, token: string) {
  const res = await ctx.get(`${API_URL}/products`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok()) throw new Error(`products failed: ${res.status()}`);
  return res.json();
}