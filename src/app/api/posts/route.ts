import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const tab = searchParams.get("tab") || "foryou";

    const posts = await prisma.post.findMany({
      where: { status: "ACTIVE", visibility: "PUBLIC" },
      include: {
        user: {
          select: {
            name: true,
            username: true,
            avatar: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const formattedPosts = posts.map((post) => ({
      ...post,
      author: {
        name: post.user.name,
        username: post.user.username,
        avatar: post.user.avatar,
        role: post.user.role,
      },
    }));

    return NextResponse.json({ posts: formattedPosts });
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}
