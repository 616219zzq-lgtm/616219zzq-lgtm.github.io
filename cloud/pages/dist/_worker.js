export default {
 fetch(request, env) {
  return env.WALL.fetch(request);
 }
};
