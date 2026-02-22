//C:\olms\olms\web\src\lib\polyFill.ts
console.log("polyFill.ts is being evaluated in polyfill file",  typeof Promise.withResolvers === 'function');
if (typeof Promise.withResolvers === 'undefined') {
  (Promise as any).withResolvers = function <T>() {
    let resolve: (value: T | PromiseLike<T>) => void = () => {};
    let reject: (reason?: any) => void = () => {};
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    console.log('Promise.withResolvers polyfill applied (Global)');
    return { promise, resolve, reject };
  };
}else{
  console.log('Promise.withResolvers already exists');
}