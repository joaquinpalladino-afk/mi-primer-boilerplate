import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from 'next/server';
import { SupabaseClient, User } from "@supabase/supabase-js";

export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase: SupabaseClient = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value }) => {
              request.cookies.set({ name, value });
            });

            supabaseResponse = NextResponse.next({
              request,
            });

            cookiesToSet.forEach(({ name, value, options }) => {
              supabaseResponse.cookies.set({ name, value, options });
            });
          } catch (error) {
            console.error(error);
          }
        }
      }
    }
  );

  await supabase.auth.getUser();

  return supabaseResponse;
}

export async function getUser(request: NextRequest, response: NextResponse): Promise<{ user: User | null }> {
  const supabase: SupabaseClient = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value }) => {
              request.cookies.set({ name, value });
            });

            response = NextResponse.next({
              request,
            });

            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set({ name, value, options });
            });
          } catch (error) {
            console.error(error);
          }
        }
      }
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  return { user };
}
