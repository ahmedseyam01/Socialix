// The API has changed shape over time: newer endpoints wrap everything in `data`,
// older ones put fields at the top level, and some lists arrive under different keys.
// All of that guessing lives here, so the rest of the app gets one clean shape.

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

/** The id of a user/post/comment — whether given the object or the id itself */
export const idOf = (entity) => (isObject(entity) ? entity._id || entity.id : entity) || null;

/** The object that actually holds the fields: `body.data` when it's wrapped, else the body */
const payloadOf = (body) => (isObject(body?.data) ? body.data : body);

/** Every place a field may be, in order of preference */
const candidates = (body, keys) => keys.flatMap((key) => [payloadOf(body)?.[key], body?.[key]]);

/** First array found under any of `keys` (wrapped or not), else a bare `data` array */
export function listFrom(body, ...keys) {
  for (const value of candidates(body, keys)) {
    if (Array.isArray(value)) return value;
    if (Array.isArray(value?.data)) return value.data; // paginated: { posts: { data: [...] } }
  }
  if (Array.isArray(body?.data)) return body.data;
  return Array.isArray(body) ? body : [];
}

/** First object found under any of `keys` (wrapped or not) */
export function itemFrom(body, ...keys) {
  return candidates(body, keys).find(isObject) ?? null;
}

/** First value of the given `typeof` found under any of `keys` (wrapped or not) */
export function valueFrom(body, type, ...keys) {
  return candidates(body, keys).find((value) => typeof value === type);
}

/** `body.data` itself, when it's the entity (has an id) rather than a wrapper */
export const dataEntity = (body) => (isObject(body?.data) && (body.data._id || body.data.id) ? body.data : null);
