export class Category {
  private constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string,
    public readonly isActive: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  /** Reconstruct from DB data (repository layer). */
  static fromPersistence(data: {
    id: string;
    name: string;
    description: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): Category {
    return new Category(
      data.id,
      data.name,
      data.description,
      data.isActive,
      data.createdAt,
      data.updatedAt
    );
  }

  /** Create a brand-new category (admin "add category" use case). */
  static create(data: {
    id: string;
    name: string;
    description?: string;
  }): Category {
    const name = data.name.trim();

    if (name.length < 2) {
      throw new Error("Category name must be at least 2 characters long");
    }

    const now = new Date();

    return new Category(
      data.id,
      name,
      data.description?.trim() ?? "",
      true,
      now,
      now
    );
  }

  // ---- Behavior ----

  rename(newName: string): Category {
    const name = newName.trim();
    if (name.length < 2) {
      throw new Error("Category name must be at least 2 characters long");
    }
    return new Category(
      this.id,
      name,
      this.description,
      this.isActive,
      this.createdAt,
      new Date()
    );
  }

  updateDescription(description: string): Category {
    return new Category(
      this.id,
      this.name,
      description.trim(),
      this.isActive,
      this.createdAt,
      new Date()
    );
  }

  deactivate(): Category {
    if (!this.isActive) throw new Error("Category is already inactive");
    return new Category(
      this.id, this.name, this.description,
      false, this.createdAt, new Date()
    );
  }

  activate(): Category {
    if (this.isActive) throw new Error("Category is already active");
    return new Category(
      this.id, this.name, this.description,
      true, this.createdAt, new Date()
    );
  }
}