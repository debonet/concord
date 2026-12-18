# Sidecar scope separator

> {#m-p36qwb} USER: Wait a minute. That CNAME file has a single line in it, and so the problem is that the .concord file is forced to stick the @implements and @tested-by and #im tags above it at the top of the file.
>
> If it were not the top of the file, there'd be no problem.
>
> So let's make the .concord file inject something that pushes those tags out of the location where we consider them file-wide effects. e.g.:
>
> --- a/site/CNAME
> +++ b/site/CNAME
> @@ -0,0 +1,4 @@
> +@----------
> +@implements s-kscpcg
> +@tested-by #ut-3zb1da
> +#im-05494108
>
> where the @------- line separates anything that should be considered top of file from things that should be considered applying to only the first item
