using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fledge.Domain.Database.Migrations;

/// <inheritdoc />
public partial class _20261223170446_AddSpeciesSound : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Sound",
            table: "Species",
            type: "character varying(80)",
            maxLength: 80,
            nullable: false,
            defaultValue: "");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "Sound",
            table: "Species");
    }
}
