function multiply(num1, num2) {
    const a = Array(num1.length + num2.length).fill(0);
    for (let i = 0; i < num1.length; i++)
        for (let j = 0; j < num2.length; j++)
            a[i + j + 1] += Number(num1[i]) * Number(num2[j]);
    for (let i = a.length - 1; i > 0; i--) {
        a[i - 1] += Math.floor(a[i] / 10);
        a[i] %= 10;
    }
    return a.join('').replace(/^0+/, '') || '0';
}
