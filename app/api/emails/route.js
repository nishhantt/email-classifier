import { auth } from "../auth/[...nextauth]/route";
import { google } from "googleapis";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const session = await auth();
    
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { error: "Unauthorized - Please sign in" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const count = parseInt(searchParams.get('count') || '15');

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({
      access_token: session.accessToken,
    });

    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

    const listResponse = await gmail.users.messages.list({
      userId: 'me',
      maxResults: count,
    });

    if (!listResponse.data.messages) {
      return NextResponse.json({ emails: [] });
    }

    const emailPromises = listResponse.data.messages.map(async (message) => {
      const msg = await gmail.users.messages.get({
        userId: 'me',
        id: message.id,
        format: 'full',
      });

      const headers = msg.data.payload.headers;
      const subject = headers.find(h => h.name === 'Subject')?.value || 'No Subject';
      const from = headers.find(h => h.name === 'From')?.value || 'Unknown';
      const date = headers.find(h => h.name === 'Date')?.value || '';
      const to = headers.find(h => h.name === 'To')?.value || '';

      let body = '';
      
      if (msg.data.payload.body.data) {
        body = Buffer.from(msg.data.payload.body.data, 'base64').toString('utf-8');
      } else if (msg.data.payload.parts) {
        const textPart = msg.data.payload.parts.find(
          part => part.mimeType === 'text/plain' || part.mimeType === 'text/html'
        );
        if (textPart && textPart.body.data) {
          body = Buffer.from(textPart.body.data, 'base64').toString('utf-8');
        }
      }

      const snippet = body.substring(0, 500) || msg.data.snippet || '';

      return {
        id: message.id,
        subject,
        from,
        to,
        date,
        snippet,
        body: snippet,
      };
    });

    const emails = await Promise.all(emailPromises);

    return NextResponse.json({ emails });
  } catch (error) {
    console.error('Gmail API Error:', error);
    
    if (error.code === 401) {
      return NextResponse.json(
        { error: "Gmail access expired. Please sign in again." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch emails: " + error.message },
      { status: 500 }
    );
  }
}