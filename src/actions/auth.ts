'use server'

import { NextResponse } from "next/server";
import { createSupabaseClient } from "@/lib/supabase/server";
//import {createClient} from "@/lib/supabase/client";
import { redirect } from "next/navigation";
import {z} from "zod";
import { revalidatePath } from "next/cache";
import { AuthError, OAuthResponse, Provider } from "@supabase/supabase-js";

const signUpSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(50),
    name: z.string().max(50).min(2),
    username: z.string().max(50).min(2)
});

const signInSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(50)
})

export async function loginProvider(provider: Provider): Promise<{ error: string | null; url: string | null; }> {
  try {
    const supabase = await createSupabaseClient();
    console.log(process.env.NEXT_PUBLIC_BASE_URL)
    const { error, data }: OAuthResponse = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/v1/callback`,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (error) throw error;

    return { error: null, url: data.url };
  } catch (error) {
    return { error: "Error in login provider", url: null };
  }
}

export const SendResetPasswordEmail = async (prevState: any, formData: FormData): Promise<{ success: string; message: string; }> => {
const supabase = await createSupabaseClient();
const email = formData.get("email") as string;

const {data, error} = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/auth/reset/password`
});

if(error){
    console.log(error);
    return {
        success: '',
        message: "Error al enviar el correo electrónico, intentelo de nuevo."
}
}

return {
success: 'Por favor, revise su casilla de correo electronico',
message: ''
}
}

export async function SignUp(prevState: any, formData: FormData): Promise<{ message: string; } | void> {
const supabase = await createSupabaseClient();
const email = formData.get("email") as string;
const password = formData.get("password") as string;
const name = formData.get("name") as string;
const username = formData.get("username") as string;
const result = signUpSchema.safeParse({
    email,
    password,
    name,
    username
});

if(result.success){
const {data, error} = await supabase.auth.signUp({
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    options: {
        data: {
            name: formData.get("name"),
            username: formData.get("username"),
            avatar_url: null
        }
    }
})

console.log(data);

if(error){
    console.log(error);
    return {
        message: "Hubo un error al crear el usuario, intentelo de nuevo."
    }
}
}else{
  console.log(result.error);
  return {
    message: "Hubo un error al crear el usuario, llene correctamente los campos."
  }
}

revalidatePath("/", "layout");
redirect("/auth/confirm-email");
}

export async function Login(prevState: any, formData: FormData): Promise<{ message: string; } | void> {
const email = formData.get("email") as string;
const password = formData.get("password") as string;

const result = signInSchema.safeParse({
    email,
    password
});

if(result.success){

const supabase = await createSupabaseClient();

const {data, error} = await supabase.auth.signInWithPassword({
    email: formData.get("email") as string,
    password: formData.get("password") as string,
});

if(error){
    return {
        message: "El correo electrónico o la contraseña no son correctos, intentelo de nuevo."
}
}
}else{
  console.log(result.error);
  return {
    message: "Hubo un error al iniciar sesion, llene correctamente los campos."
  }
}

revalidatePath("/", "layout");
redirect("/");

}

export async function Logout(): Promise<NextResponse<AuthError> | { message: string; } | undefined> {

const supabase = await createSupabaseClient();

  const { error } = await supabase.auth.signOut();
  if (error){
    return NextResponse.json(error);
  }; 
  if(error){
    return {
        message: "Error al cerrar sesion, intentelo de nuevo."
}
}

  revalidatePath("/", "layout");
  redirect("/auth/login");
}