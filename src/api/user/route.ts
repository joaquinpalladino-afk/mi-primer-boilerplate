import {NextResponse} from 'next/server';
import prisma from '@/lib/prisma';
import { createSupabaseClient } from "@/lib/supabase/server";
import { User, Task, Tag } from '@prisma/client';

export async function GET(): Promise<NextResponse>{
    try {
    const supabase = await createSupabaseClient();
    const session = await supabase.auth.getUser();
    const userId = session.data.user?.id;

    if (!userId) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user: User | null = await prisma.user.findUnique({
        where: {
            id: userId
        }
    });

    const tasks: Task[] = await prisma.task.findMany({
        where: {
            author:
            {
                id: userId
            }
        }
    });

    const tags: Tag[] = await prisma.tag.findMany({
        where: {
            author:
            {
                id: userId
            }
        }
    });

const task = tasks.length;
const tag = tags.length;

console.log(user?.name, tags.length);
return NextResponse.json({user, tags, tag, tasks, task});
} catch (error) {
    return NextResponse.json(error);
}
}