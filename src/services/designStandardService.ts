export interface DesignStandard {
  id: string;
  code: string;
  name: string;
  category: 'tolerance' | 'dimension' | 'surface' | 'material' | 'assembly' | 'drawing';
  description: string;
  keywords: string[];
  content: string;
  updatedAt: string;
  version: string;
}

export interface StandardMatch {
  standard: DesignStandard;
  relevance: number;
  matchedKeywords: string[];
}

export const designStandards: DesignStandard[] = [
  {
    id: 'gb-t-1800-1',
    code: 'GB/T 1800.1-2009',
    name: '产品几何技术规范(GPS) 极限与配合 第1部分：公差、偏差和配合的基础',
    category: 'tolerance',
    description: '规定了极限与配合的基础术语、定义、公差等级和基本偏差系列',
    keywords: ['公差', '配合', '偏差', 'IT等级', '孔轴配合'],
    content: '本标准规定了产品几何技术规范中极限与配合的基础。包括公差等级IT01-IT18，基本偏差代号A-ZC，孔轴配合的基孔制和基轴制。',
    updatedAt: '2023-06-15',
    version: '2009'
  },
  {
    id: 'gb-t-1804',
    code: 'GB/T 1804-2000',
    name: '一般公差 未注公差的线性和角度尺寸的公差',
    category: 'tolerance',
    description: '规定了未注公差的线性尺寸和角度尺寸的一般公差等级和极限偏差',
    keywords: ['未注公差', '一般公差', '线性尺寸', '角度尺寸', 'f级', 'm级', 'c级', 'v级'],
    content: '本标准规定了四个公差等级：f(精密级)、m(中等级)、c(粗糙级)、v(最粗级)。适用于金属切削加工件和冲压件。',
    updatedAt: '2023-06-15',
    version: '2000'
  },
  {
    id: 'gb-t-4457-4',
    code: 'GB/T 4457.4-2002',
    name: '机械制图 图样要求 图样的基本要求',
    category: 'drawing',
    description: '规定了机械图样的基本要求和绘制方法',
    keywords: ['机械制图', '图样', '视图', '剖面', '比例'],
    content: '本标准规定了机械图样的基本要求，包括视图选择、尺寸标注、技术要求、标题栏等内容。',
    updatedAt: '2023-06-15',
    version: '2002'
  },
  {
    id: 'gb-t-4458-4',
    code: 'GB/T 4458.4-2003',
    name: '机械制图 尺寸标注',
    category: 'dimension',
    description: '规定了机械图样中尺寸标注的基本规则和方法',
    keywords: ['尺寸标注', '尺寸线', '尺寸界线', '引出线', '箭头'],
    content: '本标准规定了线性尺寸、角度尺寸、圆和圆弧尺寸、球面尺寸、螺纹尺寸、齿轮尺寸等的标注方法。',
    updatedAt: '2023-06-15',
    version: '2003'
  },
  {
    id: 'gb-t-3505',
    code: 'GB/T 3505-2009',
    name: '产品几何技术规范(GPS) 表面结构 轮廓法 表面结构的术语、定义及参数',
    category: 'surface',
    description: '规定了表面结构的术语、定义及参数',
    keywords: ['表面粗糙度', 'Ra', 'Rz', 'Ry', '表面结构'],
    content: '本标准定义了表面粗糙度参数Ra(轮廓算术平均偏差)、Rz(轮廓最大高度)、Ry(轮廓最大峰谷值)等。',
    updatedAt: '2023-06-15',
    version: '2009'
  },
  {
    id: 'gb-t-1031',
    code: 'GB/T 1031-2009',
    name: '产品几何技术规范(GPS) 表面结构 轮廓法 表面粗糙度参数及其数值',
    category: 'surface',
    description: '规定了表面粗糙度参数及其数值系列',
    keywords: ['表面粗糙度', 'Ra值', 'Rz值', '取样长度', '评定长度'],
    content: '本标准规定了表面粗糙度参数Ra、Rz的数值系列。Ra常用值：0.8, 1.6, 3.2, 6.3, 12.5 μm等。',
    updatedAt: '2023-06-15',
    version: '2009'
  },
  {
    id: 'gb-t-1182',
    code: 'GB/T 1182-2008',
    name: '产品几何技术规范(GPS) 几何公差 形状、方向、位置和跳动公差标注',
    category: 'tolerance',
    description: '规定了几何公差的标注方法',
    keywords: ['形位公差', '形状公差', '位置公差', '跳动公差', '基准', '公差框格'],
    content: '本标准规定了形状公差(直线度、平面度、圆度、圆柱度)、方向公差、位置公差、跳动公差的标注方法。',
    updatedAt: '2023-06-15',
    version: '2008'
  },
  {
    id: 'gb-t-1184',
    code: 'GB/T 1184-1996',
    name: '形状和位置公差 未注公差值',
    category: 'tolerance',
    description: '规定了未注形位公差的数值',
    keywords: ['未注形位公差', 'H级', 'K级', 'L级', '平面度', '垂直度'],
    content: '本标准规定了未注形位公差的三个等级：H(精密)、K(中等)、L(低)。适用于金属切削加工件。',
    updatedAt: '2023-06-15',
    version: '1996'
  },
  {
    id: 'gb-t-5371',
    code: 'GB/T 5371-2004',
    name: '极限与配合 过盈配合的计算和选用',
    category: 'assembly',
    description: '规定了过盈配合的计算方法和选用原则',
    keywords: ['过盈配合', '压入配合', '配合压力', '传递扭矩'],
    content: '本标准提供了过盈配合的计算方法，包括过盈量计算、配合压力计算、传递扭矩计算等。',
    updatedAt: '2023-06-15',
    version: '2004'
  },
  {
    id: 'iso-2768',
    code: 'ISO 2768-1:1989',
    name: '一般公差 第1部分：未注公差的线性和角度尺寸的公差',
    category: 'tolerance',
    description: '国际标准，规定了未注公差的一般公差',
    keywords: ['ISO标准', '未注公差', 'fine', 'medium', 'coarse', 'very coarse'],
    content: 'ISO 2768-1规定了四个公差等级：fine(f)、medium(m)、coarse(c)、very coarse(v)。',
    updatedAt: '2023-06-15',
    version: '1989'
  },
  {
    id: 'gb-t-6403-1',
    code: 'GB/T 6403.1-2008',
    name: '零件倒圆与倒角',
    category: 'dimension',
    description: '规定了零件倒圆和倒角的尺寸系列',
    keywords: ['倒角', '倒圆', 'C角', 'R角', '工艺要求'],
    content: '本标准规定了倒圆半径R系列：0.1, 0.2, 0.3, 0.5, 0.8, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25 mm等。',
    updatedAt: '2023-06-15',
    version: '2008'
  },
  {
    id: 'gb-t-13911',
    code: 'GB/T 13911-2008',
    name: '机械制图 图样要求 金属镀层和化学处理图层表示法',
    category: 'material',
    description: '规定了金属镀层和化学处理层的标注方法',
    keywords: ['电镀', '化学处理', '镀层标注', '表面处理'],
    content: '本标准规定了镀锌、镀铬、镀镍、氧化、磷化等表面处理的标注方法。',
    updatedAt: '2023-06-15',
    version: '2008'
  }
];

export function searchDesignStandards(
  query: string,
  category?: string
): StandardMatch[] {
  if (!query.trim()) {
    return [];
  }

  const queryWords = query.toLowerCase().split(/\s+/);
  const results: StandardMatch[] = [];

  designStandards.forEach((standard) => {
    if (category && standard.category !== category) {
      return;
    }

    const matchedKeywords: string[] = [];
    let relevance = 0;

    if (standard.code.toLowerCase().includes(query.toLowerCase())) {
      relevance += 50;
      matchedKeywords.push(standard.code);
    }

    if (standard.name.toLowerCase().includes(query.toLowerCase())) {
      relevance += 40;
      matchedKeywords.push(standard.name);
    }

    standard.keywords.forEach((keyword) => {
      if (queryWords.some(word => keyword.toLowerCase().includes(word))) {
        relevance += 20;
        matchedKeywords.push(keyword);
      }
    });

    queryWords.forEach((word) => {
      if (standard.description.toLowerCase().includes(word)) {
        relevance += 5;
      }
      if (standard.content.toLowerCase().includes(word)) {
        relevance += 2;
      }
    });

    if (relevance > 0) {
      results.push({
        standard,
        relevance: Math.min(relevance, 100),
        matchedKeywords
      });
    }
  });

  return results.sort((a, b) => b.relevance - a.relevance);
}

export function getStandardsByCategory(category: string): DesignStandard[] {
  return designStandards.filter((s) => s.category === category);
}

export function getStandardById(id: string): DesignStandard | undefined {
  return designStandards.find((s) => s.id === id);
}

export const categoryNames: Record<string, string> = {
  tolerance: '公差标准',
  dimension: '尺寸标注',
  surface: '表面处理',
  material: '材料工艺',
  assembly: '装配配合',
  drawing: '制图规范'
};
