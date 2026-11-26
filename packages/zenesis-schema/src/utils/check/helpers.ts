export function isInstanceOf<T>(cls: new (...args: any[]) => T) {
    return (obj: any): obj is T => obj instanceof cls
}

export function isAny<Xs extends any[]>(
    ...predicates: {
        [T in keyof Xs]: (what: any) => what is Xs[T]
    }
) {
    return <As extends Xs[number]>(obj: any): obj is As => {
        return predicates.some(predicate => predicate(obj))
    }
}
