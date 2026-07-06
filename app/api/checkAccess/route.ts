import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { query } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const url_id = url.searchParams.get("url_id");

    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return new Response(
        JSON.stringify({ hasAccess: false }),
        { status: 401 }
      );
    }

    const userId = session.user.id;

    const results: any = await query(
      "SELECT COUNT(*) as cnt FROM service_url WHERE sign_up_id=? AND url_id=?",
      [userId, url_id]
    );

    const hasAccess = (results?.[0]?.cnt ?? 0) > 0;

    return new Response(
      JSON.stringify({ hasAccess }),
      { status: 200 }
    );

  } catch (err) {
    console.error(err);

    return new Response(
      JSON.stringify({ hasAccess: false }),
      { status: 500 }
    );
  }
}