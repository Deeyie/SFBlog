// src/utils/serialize.ts
export const serializeObject = (obj: any) => {
  // 创建一个新对象以避免修改原始对象
  const clonedObj = { ...obj };

  // 遍历对象属性，将空字符串转换为 null
  Object.keys(clonedObj).forEach(key => {
    if (clonedObj[key] === '' && key !== 'bio') {
      clonedObj[key] = null;
    }
  });

  const serialized = JSON.stringify(clonedObj, (key, value) => {
    if (value === undefined || value === null) {
      return null;
    }
    return value;
  });

  return serialized;
};