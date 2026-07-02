export function gelfTruncateFieldOverLimit<T>(fieldData: T, lengthLimit: number): T | string {
    const jsonData = typeof fieldData === 'string' ? fieldData : JSON.stringify(fieldData);
    if (jsonData?.length > lengthLimit) {
        const message = `...truncated. Length was ${jsonData?.length} ...`;
        return jsonData.slice(0, lengthLimit - message.length) + message;
    }
    return fieldData;
}
