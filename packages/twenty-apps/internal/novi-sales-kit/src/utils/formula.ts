// Small arithmetic language for formula fields: numbers, field names
// (bare or in [brackets]), + - * / and parentheses. No eval, no functions.

export type FormulaNode =
  | { kind: 'number'; value: number }
  | { kind: 'field'; name: string }
  | { kind: 'negate'; operand: FormulaNode }
  | {
      kind: 'binary';
      operator: '+' | '-' | '*' | '/';
      left: FormulaNode;
      right: FormulaNode;
    };

type Token =
  | { kind: 'number'; value: number }
  | { kind: 'field'; name: string }
  | { kind: 'operator'; value: '+' | '-' | '*' | '/' }
  | { kind: 'open' }
  | { kind: 'close' };

const NAME_CHARACTER = /[\p{L}\p{N}_]/u;

export const tokenizeFormula = (formula: string): Token[] => {
  const tokens: Token[] = [];
  let index = 0;

  while (index < formula.length) {
    const character = formula[index];

    if (/\s/.test(character)) {
      index++;
    } else if ('+-*/'.includes(character)) {
      tokens.push({
        kind: 'operator',
        value: character as '+' | '-' | '*' | '/',
      });
      index++;
    } else if (character === '(') {
      tokens.push({ kind: 'open' });
      index++;
    } else if (character === ')') {
      tokens.push({ kind: 'close' });
      index++;
    } else if (character === '[') {
      const end = formula.indexOf(']', index);

      if (end === -1) {
        throw new Error('Missing ]');
      }

      tokens.push({
        kind: 'field',
        name: formula.slice(index + 1, end).trim(),
      });
      index = end + 1;
    } else if (/[0-9]/.test(character)) {
      const match = /^[0-9]+(?:[.,][0-9]+)?/.exec(formula.slice(index));
      const text = match?.[0] ?? character;

      tokens.push({ kind: 'number', value: Number(text.replace(',', '.')) });
      index += text.length;
    } else if (NAME_CHARACTER.test(character)) {
      let end = index;

      while (end < formula.length && NAME_CHARACTER.test(formula[end])) {
        end++;
      }

      tokens.push({ kind: 'field', name: formula.slice(index, end) });
      index = end;
    } else {
      throw new Error(`Unexpected character ${character}`);
    }
  }

  return tokens;
};

export const parseFormula = (formula: string): FormulaNode => {
  const tokens = tokenizeFormula(formula);
  let position = 0;

  const parsePrimary = (): FormulaNode => {
    const token = tokens[position++];

    if (!token) {
      throw new Error('Formula ends too early');
    }

    if (token.kind === 'number') {
      return { kind: 'number', value: token.value };
    }

    if (token.kind === 'field') {
      return { kind: 'field', name: token.name };
    }

    if (token.kind === 'operator' && token.value === '-') {
      return { kind: 'negate', operand: parsePrimary() };
    }

    if (token.kind === 'open') {
      const inner = parseSum();

      if (tokens[position++]?.kind !== 'close') {
        throw new Error('Missing )');
      }

      return inner;
    }

    throw new Error('Unexpected operator');
  };

  const parseProduct = (): FormulaNode => {
    let node = parsePrimary();

    for (
      let token = tokens[position];
      token?.kind === 'operator' &&
      (token.value === '*' || token.value === '/');
      token = tokens[position]
    ) {
      position++;
      node = {
        kind: 'binary',
        operator: token.value,
        left: node,
        right: parsePrimary(),
      };
    }

    return node;
  };

  const parseSum = (): FormulaNode => {
    let node = parseProduct();

    for (
      let token = tokens[position];
      token?.kind === 'operator' &&
      (token.value === '+' || token.value === '-');
      token = tokens[position]
    ) {
      position++;
      node = {
        kind: 'binary',
        operator: token.value,
        left: node,
        right: parseProduct(),
      };
    }

    return node;
  };

  const tree = parseSum();

  if (position < tokens.length) {
    throw new Error('Unexpected text after the formula');
  }

  return tree;
};

export const collectFieldNames = (node: FormulaNode): string[] => {
  switch (node.kind) {
    case 'field':
      return [node.name];
    case 'negate':
      return collectFieldNames(node.operand);
    case 'binary':
      return [
        ...collectFieldNames(node.left),
        ...collectFieldNames(node.right),
      ];
    default:
      return [];
  }
};

// An empty field or a division by zero makes the whole result empty.
export const evaluateFormula = (
  node: FormulaNode,
  valueOf: (fieldName: string) => number | null,
): number | null => {
  switch (node.kind) {
    case 'number':
      return node.value;
    case 'field':
      return valueOf(node.name);
    case 'negate': {
      const operand = evaluateFormula(node.operand, valueOf);

      return operand === null ? null : -operand;
    }
    case 'binary': {
      const left = evaluateFormula(node.left, valueOf);
      const right = evaluateFormula(node.right, valueOf);

      if (left === null || right === null) {
        return null;
      }

      switch (node.operator) {
        case '+':
          return left + right;
        case '-':
          return left - right;
        case '*':
          return left * right;
        case '/':
          return right === 0 ? null : left / right;
      }
    }
  }
};
