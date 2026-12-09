import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { projectArchives } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import { isProject } from '@/domain/project';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const rows = await db.select().from(projectArchives).orderBy(desc(projectArchives.updatedAt)).limit(100);
    return NextResponse.json({ projects: rows.map(row=>row.document) });
  } catch { return NextResponse.json({ error: 'Archive temporairement indisponible' },{status:503}); }
}
export async function POST(request: NextRequest) {
  try {
    const text = await request.text();
    if (text.length > 20_000_000) return NextResponse.json({error:'Projet trop volumineux'},{status:413});
    const project: unknown = JSON.parse(text);
    if (!isProject(project)) return NextResponse.json({error:'Format de projet invalide'},{status:400});
    await db.insert(projectArchives).values({id:project.id,name:project.name,document:project}).onConflictDoUpdate({target:projectArchives.id,set:{name:project.name,document:project,updatedAt:new Date()}});
    return NextResponse.json({saved:true,id:project.id});
  } catch { return NextResponse.json({error:'Impossible d’archiver ce projet'},{status:500}); }
}
export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({error:'Identifiant manquant'},{status:400});
  try { await db.delete(projectArchives).where(eq(projectArchives.id,id)); return NextResponse.json({deleted:true}); }
  catch { return NextResponse.json({error:'Suppression impossible'},{status:500}); }
}
