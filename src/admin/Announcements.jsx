import { useState } from 'react';
import { sx } from '../sx.js';
import { Page, Card, Pill, Button, Row, Field, INPUT, Toggle, Bar } from './ui.jsx';
import { useStore } from '../store.jsx';

const AUDIENCES = ['Everyone', 'All initiated members', 'East Houston', 'Southwest', 'El Paso', 'Brookshire', 'Trainers', 'Regional leaders', 'Fall 2026 graduates'];

export default function Announcements() {
  const store = useStore();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('Everyone');
  const [important, setImportant] = useState(false);
  const [spanish, setSpanish] = useState(true);
  const [sms, setSms] = useState(false);
  const [sentMsg, setSentMsg] = useState('');

  const send = () => {
    if (!title.trim()) return;
    store.publish({ title, body: body || 'Details to follow.', audience, important, lang: spanish ? 'EN + ES' : 'EN' });
    setSentMsg(`Sent to ${audience}${sms ? ' by push and SMS' : ' by push'}. Open the member app to see it arrive.`);
    setTitle(''); setBody(''); setImportant(false);
  };

  return (
    <Page title="Announcements" eyebrow="Sample data · Read receipts and acknowledgements">
      <Row>
        <Card title="New announcement" style="flex:1 1 360px">
          <Field label="Title"><input style={INPUT} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Prayer walk moved to 10 AM" /></Field>
          <Field label="Message"><textarea style={{ ...INPUT, minHeight: 110, resize: 'vertical' }} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write the details here…" /></Field>
          <Field label="Send to">
            <select style={INPUT} value={audience} onChange={(e) => setAudience(e.target.value)}>{AUDIENCES.map((a) => <option key={a}>{a}</option>)}</select>
          </Field>
          {[
            ['Mark as important', 'Members see a banner until they tap Acknowledge', important, setImportant],
            ['Include Spanish version', 'Members see their chosen language', spanish, setSpanish],
            ['Also send as SMS', 'Only to members who opted in', sms, setSms],
          ].map(([l, n, v, set]) => (
            <div key={l} style={sx('display:flex;align-items:center;gap:12px')}>
              <div style={sx('flex:1')}><div style={sx('font-size:14px;font-weight:600')}>{l}</div><div style={sx('font-size:12px;color:#5B635E')}>{n}</div></div>
              <Toggle checked={v} onChange={set} label={l} />
            </div>
          ))}
          <Button variant="primary" onClick={send}>Send announcement</Button>
          {sentMsg && <div role="status" style={sx('font-size:13px;color:#166534;font-weight:600;line-height:1.45')}>✓ {sentMsg}</div>}
        </Card>

        <Card title="Sent" sub="Who has read or acknowledged each one. Marcus R. (the member app demo) is in East Houston." style="flex:2 1 480px">
          {store.list.map((a) => {
            const pct = Math.round((a.acked / a.sent) * 100);
            const missing = a.sent - a.acked;
            return (
              <div key={a.id} className="screen-in" style={sx('display:flex;flex-direction:column;gap:8px;padding:16px;background:#F8F9F7;border-radius:14px')}>
                <div style={sx('display:flex;flex-wrap:wrap;gap:6px;align-items:center')}>
                  {a.important && <Pill tone="amber">Important</Pill>}
                  <Pill>{a.audience}</Pill>
                  <Pill tone="blue">{a.lang}</Pill>
                  <span style={sx('font-size:12px;color:#5B635E;margin-left:auto')}>{a.from} · {a.date}</span>
                </div>
                <div style={sx('font-weight:600;font-size:15px')}>{a.title}</div>
                <div style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13px;color:#3F4642')}>
                  <Bar pct={pct} width={140} />
                  <span>{a.acked} of {a.sent} {a.important ? 'acknowledged' : 'read'} ({pct}%)</span>
                  {a.important && missing > 0 && (
                    a.reminders > 0
                      ? <span role="status" style={sx('margin-left:auto;font-weight:600;color:#166534')}>✓ Reminder sent to {missing} {missing === 1 ? 'person' : 'people'}</span>
                      : <button onClick={() => store.remind(a.id)} style={sx('margin-left:auto;background:none;border:none;color:#15803D;font-weight:600;font-size:13px;min-height:36px')}>Remind the {missing} who haven’t</button>
                  )}
                </div>
              </div>
            );
          })}
        </Card>
      </Row>
    </Page>
  );
}
