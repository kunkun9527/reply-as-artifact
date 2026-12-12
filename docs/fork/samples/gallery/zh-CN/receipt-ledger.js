// An example source file for the localized gallery.
export function 保存回执(台账, 任务号, 回执) {
  if (台账.has(任务号)) return false;
  台账.set(任务号, 回执);
  return true;
}
