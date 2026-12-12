/**
 * Maps each value of an array through an async function in batches of at most
 * `batchSize` concurrent calls, preserving input order in the result.
 */
export const batchMap = async <In, Out>(
    arr: readonly In[],
    batchSize: number,
    func: (value: In) => Promise<Out>
): Promise<Out[]> => {
    const results: Out[] = [];
    for (let i = 0; i < arr.length; i += batchSize) {
        const result = await Promise.all(arr.slice(i, i + batchSize).map(func));
        results.push(...result);
    }
    return results;
};
