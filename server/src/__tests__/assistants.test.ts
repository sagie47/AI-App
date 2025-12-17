import request from 'supertest';
import express from 'express';
import assistantsRouter, { DEFAULT_SYSTEM_PROMPT } from '../routes/assistants';

jest.mock('../vapi.js', () => ({
  vapi: jest.fn(),
}));

import { vapi } from '../vapi.js';
const mockedVapi = vapi as jest.Mock;

const createApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/assistants', assistantsRouter);
  return app;
};

describe('Assistants API', () => {
  const app = createApp();

  beforeEach(() => {
    mockedVapi.mockReset();
  });

  describe('GET /assistants', () => {
    it('returns a normalized list of assistants', async () => {
      mockedVapi.mockResolvedValueOnce([
        {
          id: '1',
          name: 'Assistant 1',
          firstMessage: 'Hi',
          model: { provider: 'openai', model: 'gpt-4o-mini' },
        },
      ]);

      const response = await request(app).get('/assistants');

      expect(response.status).toBe(200);
      expect(mockedVapi).toHaveBeenCalledWith('/assistant', { method: 'GET' });
      expect(response.body).toEqual([
        {
          id: '1',
          name: 'Assistant 1',
          script: 'Hi',
          llm: { provider: 'openai', model: 'gpt-4o-mini' },
        },
      ]);
    });
  });

  describe('GET /assistants/:id', () => {
    it('returns a single assistant', async () => {
      const assistant = {
        id: 'agent-42',
        name: 'Receptionist',
        firstMessage: 'Hello there',
        model: { provider: 'openai', model: 'gpt-4o-mini' },
      };
      mockedVapi.mockResolvedValueOnce(assistant);

      const response = await request(app).get('/assistants/agent-42');

      expect(response.status).toBe(200);
      expect(mockedVapi).toHaveBeenCalledWith('/assistant/agent-42', { method: 'GET' });
      expect(response.body).toEqual({
        id: 'agent-42',
        name: 'Receptionist',
        script: 'Hello there',
        llm: { provider: 'openai', model: 'gpt-4o-mini' },
      });
    });
  });

  describe('POST /assistants', () => {
    it('creates an assistant with fallback system prompt', async () => {
      mockedVapi.mockResolvedValueOnce({
        id: '3',
        name: 'Front Desk',
        firstMessage: 'Hello!',
        model: { provider: 'openai', model: 'gpt-4o-mini', messages: [] },
      });

      const response = await request(app)
        .post('/assistants')
        .send({
          name: 'Front Desk',
          script: 'Hello!',
        });

      expect(response.status).toBe(201);
      expect(mockedVapi).toHaveBeenCalledTimes(1);
      const [, options] = mockedVapi.mock.calls[0];
      expect(options.method).toBe('POST');
      const payload = JSON.parse(options.body);
      expect(payload).toMatchObject({
        name: 'Front Desk',
        firstMessage: 'Hello!',
      });
      expect(payload.model).toMatchObject({
        provider: 'openai',
        model: 'gpt-4o-mini',
      });
      expect(payload.model.messages[0]).toEqual({
        role: 'system',
        content: DEFAULT_SYSTEM_PROMPT,
      });
    });

    it('returns 400 when required fields are missing', async () => {
      const response = await request(app)
        .post('/assistants')
        .send({ script: 'Missing name' });

      expect(response.status).toBe(400);
      expect(mockedVapi).not.toHaveBeenCalled();
    });
  });

  describe('POST /assistants/simple', () => {
    it('passes through provided model messages when supplied', async () => {
      mockedVapi.mockResolvedValueOnce({
        id: 'simple-1',
        name: 'Lobby',
        firstMessage: 'Welcome!',
        model: {
          provider: 'openai',
          model: 'gpt-custom',
          messages: [
            { role: 'system', content: 'Custom system' },
            { role: 'user', content: 'Hi there' },
          ],
        },
      });

      const response = await request(app)
        .post('/assistants/simple')
        .send({
          name: 'Lobby',
          firstMessage: 'Welcome!',
          model: {
            provider: 'openai',
            model: 'gpt-custom',
            messages: [
              { role: 'system', content: 'Custom system' },
              { role: 'user', content: 'Hi there' },
            ],
          },
        });

      expect(response.status).toBe(201);
      const [, options] = mockedVapi.mock.calls[0];
      const payload = JSON.parse(options.body);
      expect(payload.model).toEqual({
        provider: 'openai',
        model: 'gpt-custom',
        messages: [
          { role: 'system', content: 'Custom system' },
          { role: 'user', content: 'Hi there' },
        ],
      });
    });
  });

  describe('PATCH /assistants/:id', () => {
    it('updates assistant model messages when provided', async () => {
      mockedVapi.mockResolvedValueOnce({
        id: 'agent-10',
        name: 'Agent 10',
        firstMessage: 'Existing message',
        model: {
          provider: 'openai',
          model: 'gpt-4o-mini',
          messages: [{ role: 'system', content: 'New prompt' }],
        },
      });

      const response = await request(app)
        .patch('/assistants/agent-10')
        .send({
          model: {
            provider: 'openai',
            model: 'gpt-4o-mini',
            messages: [{ role: 'system', content: 'New prompt' }],
          },
        });

      expect(response.status).toBe(200);
      const [path, options] = mockedVapi.mock.calls[0];
      expect(path).toBe('/assistant/agent-10');
      const payload = JSON.parse(options.body);
      expect(payload.model).toEqual({
        provider: 'openai',
        model: 'gpt-4o-mini',
        messages: [{ role: 'system', content: 'New prompt' }],
      });
    });
  });

  describe('DELETE /assistants/:id', () => {
    it('deletes an assistant', async () => {
      mockedVapi.mockResolvedValueOnce({});

      const response = await request(app).delete('/assistants/agent-20');

      expect(response.status).toBe(204);
      expect(mockedVapi).toHaveBeenCalledWith('/assistant/agent-20', { method: 'DELETE' });
    });
  });
});
